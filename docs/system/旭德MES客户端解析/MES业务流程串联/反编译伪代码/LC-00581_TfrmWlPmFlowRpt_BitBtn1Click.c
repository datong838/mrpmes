
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn1Click(int param_1)

{
  char cVar1;
  undefined4 uVar2;
  int iVar3;
  int *piVar4;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar5;
  undefined *puVar6;
  undefined4 in_stack_ffffffac;
  undefined1 *in_stack_ffffffb4;
  undefined *puVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined4 *puStack_2c;
  undefined *puStack_28;
  undefined4 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 *puStack_10;
  undefined4 *puStack_c;
  undefined4 *puStack_8;
  
  puStack_18 = &stack0xfffffffc;
  puStack_10 = (undefined4 *)0x6;
  do {
    puStack_8 = (undefined4 *)0x0;
    puStack_10 = (undefined4 *)((int)puStack_10 + -1);
  } while (puStack_10 != (undefined4 *)0x0);
  puStack_1c = &UNK_00a463c4;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_24 = (undefined4 *)0x14;
  puStack_28 = &UNK_00a46186;
  FUN_00406260(&puStack_8,_UNK_00a46128,1);
  puStack_24 = (undefined4 *)0x14;
  puStack_28 = &UNK_00a4619e;
  FUN_00406260(&puStack_c,_UNK_00a46128,1);
  puStack_24 = (undefined4 *)0x14;
  puStack_28 = &UNK_00a461b6;
  FUN_00406260(&puStack_10,_UNK_00a46128,1);
  puStack_24 = puStack_c;
  puStack_28 = &UNK_00a461c5;
  puStack_28 = (undefined *)FUN_004060ac(puStack_c);
  puStack_2c = puStack_10;
  puStack_30 = &UNK_00a461d2;
  puStack_30 = (undefined *)FUN_004060ac(puStack_10);
  uStack_34 = 0;
  uStack_38 = 1;
  uVar10 = 0;
  uVar9 = 0;
  uVar8 = 0;
  uVar2 = FUN_004060ac(puStack_8);
  puVar7 = &UNK_00a461f6;
  cVar1 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,puStack_8,uVar2,uVar8,uVar9,uVar10);
  uVar5 = cVar1 == '\0';
  if (!(bool)uVar5) {
    FUN_004048e8(param_1 + 0x438,*puStack_8);
    FUN_004048e8(param_1 + 0x43c,*puStack_10);
    FUN_004095b4(*puStack_10,&uStack_20);
    FUN_00409344(uStack_20,&puStack_1c);
    puVar7 = puStack_1c;
    FUN_00409344("normalPmno",&puStack_24);
    FUN_00404c90(puVar7,puStack_24);
    if ((bool)uVar5) {
      FUN_00404894(param_1 + 0x43c);
    }
    FUN_0040492c(&puStack_18,*puStack_10);
    FUN_004095b4(puStack_18,&puStack_28);
    iVar3 = FUN_00404b4c(puStack_28);
    if (iVar3 == 0) {
      FUN_0040492c(&puStack_18,"normalPmno");
    }
    piVar4 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
    puVar7 = (undefined *)0x0;
    in_stack_ffffffb4 = &stack0xffffffec;
    in_stack_ffffffac = 0;
    cVar1 = FUN_00921cdc(*(undefined4 *)PTR_DAT_00a7df00,*(undefined4 *)(param_1 + 0x438),puStack_18
                         ,0,0,in_stack_ffffffb4,0);
    if (cVar1 == '\0') {
      FUN_0044ab1c(&UNK_00a463f0,0,CONCAT22(extraout_var,_UNK_00a463e4),0);
    }
    else {
      uVar2 = *puStack_c;
      puVar6 = &UNK_00a46414;
      uVar8 = *puStack_8;
      FUN_00404c0c(&puStack_2c,3);
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),puStack_2c);
      iVar3 = (**(code **)(*piVar4 + 0x14c))();
      if (0 < iVar3) {
        FUN_004095b4(*(undefined4 *)(param_1 + 0x43c),&puStack_30);
        if (puStack_30 == (undefined *)0x0) {
          FUN_00404c0c(&uStack_38,3);
          FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),uStack_38);
        }
        else {
          FUN_00404c0c(&uStack_34,3);
          FUN_00451ab8(*(undefined4 *)(param_1 + 0x338),uStack_34);
        }
      }
      iVar3 = **(int **)(param_1 + 0x334);
      (**(code **)(iVar3 + 200))(*(int **)(param_1 + 0x334),1,iVar3,uVar8,puVar6,uVar2);
      FUN_00a3f308(param_1);
    }
  }
  *in_FS_OFFSET = in_stack_ffffffac;
  FUN_004048b8(&uStack_38,9,in_stack_ffffffb4,&UNK_00a463cb,puVar7);
  FUN_004054f4(&puStack_10,_UNK_00a46128,3);
  return;
}

