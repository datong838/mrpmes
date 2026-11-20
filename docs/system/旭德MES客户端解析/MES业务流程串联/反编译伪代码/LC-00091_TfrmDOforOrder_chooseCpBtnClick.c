
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void chooseCpBtnClick(int param_1)

{
  char cVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  undefined4 uVar11;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 *puStack_8;
  
  puStack_18 = &stack0xfffffffc;
  puStack_8 = (undefined4 *)0x0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_00774248;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  FUN_00406260(&puStack_8,_UNK_0077413c,1,0x14);
  FUN_00406260(&uStack_c,_UNK_0077413c,1,0x14);
  FUN_00406260(&uStack_10,_UNK_0077413c,1,0x14);
  uVar11 = uStack_c;
  uVar2 = FUN_004060ac(uStack_c);
  uVar10 = uStack_10;
  uVar3 = FUN_004060ac(uStack_10);
  uVar9 = 0;
  uVar8 = 1;
  uVar7 = 0;
  uVar6 = 0;
  uVar5 = 0;
  uVar4 = FUN_004060ac(puStack_8);
  cVar1 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,puStack_8,uVar4,uVar5,uVar6,uVar7,uVar8,uVar9
                       ,uVar3,uVar10,uVar2,uVar11);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3d4),*puStack_8);
    (**(code **)(**(int **)(param_1 + 0x3d0) + 200))(*(int **)(param_1 + 0x3d0),1);
  }
  *in_FS_OFFSET = uVar5;
  FUN_004054f4(&uStack_10,_UNK_0077413c,3,&UNK_0077424f);
  return;
}

