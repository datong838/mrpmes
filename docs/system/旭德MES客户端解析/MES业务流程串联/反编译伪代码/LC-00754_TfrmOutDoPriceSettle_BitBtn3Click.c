
void BitBtn3Click(int param_1)

{
  int iVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar3;
  undefined *puVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_009fa69c;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  uVar7 = 0;
  uVar6 = 0;
  cVar2 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,&uStack_c,0,0,0,0,0,0,0,&uStack_10,0,
                       &uStack_8);
  if (cVar2 != '\0') {
    FUN_004048e8(param_1 + 0x3f0,uStack_c);
    puVar4 = &UNK_009fa6b0;
    uVar3 = uStack_c;
    uVar5 = uStack_8;
    FUN_00404c0c(&uStack_14,3);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x334),uStack_14);
    iVar1 = **(int **)(param_1 + 0x330);
    (**(code **)(iVar1 + 200))(*(int **)(param_1 + 0x330),1,iVar1,uVar3,puVar4,uVar5);
  }
  *in_FS_OFFSET = uVar6;
  FUN_004048b8(&uStack_14,4,uVar7,&UNK_009fa6a3);
  return;
}

