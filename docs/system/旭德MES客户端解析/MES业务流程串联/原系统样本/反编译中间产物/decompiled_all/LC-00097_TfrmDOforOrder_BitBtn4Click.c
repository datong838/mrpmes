
void BitBtn4Click(int param_1)

{
  char cVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar3;
  undefined4 *puVar4;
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
  puStack_20 = &UNK_0076a01c;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  cVar1 = (**(code **)(**(int **)(param_1 + 0x478) + 0xc4))();
  if (cVar1 != '\0') {
    FUN_004095b4(*(undefined4 *)(param_1 + 0x584),&uStack_14);
    iVar2 = FUN_00404b4c(uStack_14);
    if (0 < iVar2) {
      FUN_0040492c(&uStack_c,*(undefined4 *)(param_1 + 0x584));
    }
  }
  puVar4 = &uStack_10;
  uVar3 = 0xffffffff;
  cVar1 = FUN_007c8020(*(undefined4 *)PTR_DAT_00a7d6e4,param_1 + 0x5a4,&uStack_8,0xffffffff,uStack_c
                      );
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x374),uStack_8);
  }
  *in_FS_OFFSET = uVar3;
  FUN_00404894(&uStack_14,uVar3,puVar4,&UNK_0076a023);
  FUN_004048b8(&uStack_c,2);
  return;
}

